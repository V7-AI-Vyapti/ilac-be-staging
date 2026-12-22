import {
    DECISION_ENGINE_ERRORS,
    SEARCH_TRACE_EVENTS,
} from '../constants.js';
import type {
    EngineTraceEvent,
    SearchCompareResult,
    SearchInput,
    SearchResult,
} from '../types.js';
import { assertAdmissibleHeuristic } from './assert-admissible-heuristic.js';
import {
    buildAdjacency,
    nodeById,
    pathCost,
    reconstructPath,
    type Adjacency,
} from './graph.js';
import { buildHeuristic } from './heuristics.js';

type OpenNode = {
    id: string;
    g: number;
    h: number;
    f: number;
    order: number;
};

type WalkResult = {
    found: boolean;
    path: string[];
    cost: number | null;
    expanded: string[];
};

function searchShortestPath(input: SearchInput): SearchResult {
    const trace: EngineTraceEvent[] = [];
    const invalid = validateSearchInput(input);
    if (invalid) {
        return failedSearch(invalid.reason, invalid.errorCode, trace);
    }
    const heuristic = buildHeuristic(input);
    if (!heuristic.ok) {
        return failedSearch(heuristic.reason, heuristic.errorCode, trace);
    }
    if (!recordAdmissibleCheck(input, heuristic.values, trace)) {
        return failedSearch(
            'Heuristic overestimates remaining cost',
            DECISION_ENGINE_ERRORS.HEURISTIC_NOT_ADMISSIBLE,
            trace,
        );
    }
    return finishSearch(input, heuristic.values, trace);
}

function recordAdmissibleCheck(
    input: SearchInput,
    heuristic: Record<string, number>,
    trace: EngineTraceEvent[],
): boolean {
    const admissible = assertAdmissibleHeuristic({
        nodes: input.nodes,
        edges: input.edges,
        goal: input.goal,
        heuristic,
    });
    trace.push({
        event: SEARCH_TRACE_EVENTS.HEURISTIC_CHECK,
        detail: {
            admissible: admissible.admissible,
            values: heuristic,
            violations: admissible.violations,
        },
    });
    return admissible.admissible;
}

function finishSearch(
    input: SearchInput,
    heuristic: Record<string, number>,
    trace: EngineTraceEvent[],
): SearchResult {
    const walk = runAStar(input, heuristic, trace);
    const skippedNodes = skippedFrom(input, walk.expanded);
    recordSkippedAndPath(walk, skippedNodes, trace);
    const compare = input.compare
        ? compareSearches(input, heuristic, trace)
        : null;
    return {
        found: walk.found,
        path: walk.path,
        totalCost: walk.cost,
        expansionOrder: walk.expanded,
        skippedNodes,
        reason: searchReason(walk, skippedNodes),
        compare,
        trace,
        errorCode: walk.found ? null : DECISION_ENGINE_ERRORS.BAD_REQUEST,
    };
}

function recordSkippedAndPath(
    walk: WalkResult,
    skippedNodes: string[],
    trace: EngineTraceEvent[],
): void {
    for (const nodeId of skippedNodes) {
        trace.push({
            event: SEARCH_TRACE_EVENTS.SKIP,
            detail: { nodeId },
        });
    }
    if (!walk.found) {
        return;
    }
    trace.push({
        event: SEARCH_TRACE_EVENTS.PATH_FOUND,
        detail: { path: walk.path, cost: walk.cost },
    });
}

function validateSearchInput(
    input: SearchInput,
): { errorCode: string; reason: string } | null {
    if (!nodeById(input.nodes, input.start)) {
        return {
            errorCode: DECISION_ENGINE_ERRORS.BAD_REQUEST,
            reason: `Unknown start node ${input.start}`,
        };
    }
    if (!nodeById(input.nodes, input.goal)) {
        return {
            errorCode: DECISION_ENGINE_ERRORS.BAD_REQUEST,
            reason: `Unknown goal node ${input.goal}`,
        };
    }
    return null;
}

function runAStar(
    input: SearchInput,
    heuristic: Record<string, number>,
    trace: EngineTraceEvent[],
): WalkResult {
    return walkGraph({
        input,
        score: function aStarScore(node) {
            return node.f;
        },
        heuristic,
        useHeuristic: true,
        visit: 'best',
        trace,
        recordExpand: true,
    });
}

function compareSearches(
    input: SearchInput,
    heuristic: Record<string, number>,
    trace: EngineTraceEvent[],
): SearchResult['compare'] {
    const silent: EngineTraceEvent[] = [];
    const breadthFirst = walkGraph({
        input,
        score: function breadthFirstScore(node) {
            return node.order;
        },
        heuristic,
        useHeuristic: false,
        visit: 'first',
        trace: silent,
        recordExpand: false,
    });
    const uniformCost = walkGraph({
        input,
        score: function uniformCostScore(node) {
            return node.g;
        },
        heuristic,
        useHeuristic: false,
        visit: 'best',
        trace: silent,
        recordExpand: false,
    });
    const greedy = walkGraph({
        input,
        score: function greedyScore(node) {
            return node.h;
        },
        heuristic,
        useHeuristic: true,
        visit: 'first',
        trace: silent,
        recordExpand: false,
    });
    const compare = {
        breadthFirst: toCompare(breadthFirst),
        uniformCost: toCompare(uniformCost),
        greedy: toCompare(greedy),
    };
    trace.push({
        event: SEARCH_TRACE_EVENTS.COMPARE,
        detail: compare,
    });
    return compare;
}

function walkGraph(args: {
    input: SearchInput;
    score: (node: OpenNode) => number;
    heuristic: Record<string, number>;
    useHeuristic: boolean;
    visit: 'first' | 'best';
    trace: EngineTraceEvent[];
    recordExpand: boolean;
}): WalkResult {
    const adjacency = buildAdjacency(args.input);
    const startH = heuristicValue(args, args.input.start);
    const open: OpenNode[] = [
        {
            id: args.input.start,
            g: 0,
            h: startH,
            f: startH,
            order: 0,
        },
    ];
    const bestG: Record<string, number> = {};
    bestG[args.input.start] = 0;
    const cameFrom: Record<string, string> = {};
    const closed = new Set<string>();
    const expanded: string[] = [];
    let nextOrder = 1;

    while (open.length > 0) {
        const current = takeBest(open, args.score);
        if (closed.has(current.id)) {
            continue;
        }
        closed.add(current.id);
        expanded.push(current.id);
        if (args.recordExpand) {
            args.trace.push({
                event: SEARCH_TRACE_EVENTS.EXPAND,
                detail: {
                    nodeId: current.id,
                    g: current.g,
                    h: current.h,
                    f: current.f,
                },
            });
        }
        if (current.id === args.input.goal) {
            const path = reconstructPath(
                cameFrom,
                args.input.start,
                args.input.goal,
            );
            return {
                found: true,
                path,
                cost: pathCost(path, args.input.edges),
                expanded,
            };
        }
        nextOrder = relaxNeighbors({
            adjacency,
            current,
            args,
            open,
            bestG,
            cameFrom,
            closed,
            nextOrder,
        });
    }

    return { found: false, path: [], cost: null, expanded };
}

function heuristicValue(
    args: { heuristic: Record<string, number>; useHeuristic: boolean },
    nodeId: string,
): number {
    if (!args.useHeuristic) {
        return 0;
    }
    return args.heuristic[nodeId] ?? 0;
}

function relaxNeighbors(args: {
    adjacency: Adjacency;
    current: OpenNode;
    args: {
        input: SearchInput;
        heuristic: Record<string, number>;
        useHeuristic: boolean;
        visit: 'first' | 'best';
    };
    open: OpenNode[];
    bestG: Record<string, number>;
    cameFrom: Record<string, string>;
    closed: Set<string>;
    nextOrder: number;
}): number {
    const edges = args.adjacency[args.current.id] ?? [];
    let nextOrder = args.nextOrder;
    for (const edge of edges) {
        if (args.closed.has(edge.to)) {
            continue;
        }
        const tentative = args.current.g + edge.cost;
        const known = args.bestG[edge.to];
        if (args.args.visit === 'first' && known !== undefined) {
            continue;
        }
        if (known !== undefined && tentative >= known) {
            continue;
        }
        args.bestG[edge.to] = tentative;
        args.cameFrom[edge.to] = args.current.id;
        const h = heuristicValue(args.args, edge.to);
        args.open.push({
            id: edge.to,
            g: tentative,
            h,
            f: tentative + h,
            order: nextOrder,
        });
        nextOrder += 1;
    }
    return nextOrder;
}

function takeBest(
    open: OpenNode[],
    score: (node: OpenNode) => number,
): OpenNode {
    let bestIndex = 0;
    for (let i = 1; i < open.length; i += 1) {
        const challenger = open[i];
        const incumbent = open[bestIndex];
        const challengerScore = score(challenger);
        const incumbentScore = score(incumbent);
        if (challengerScore < incumbentScore) {
            bestIndex = i;
            continue;
        }
        if (challengerScore > incumbentScore) {
            continue;
        }
        if (challenger.h < incumbent.h) {
            bestIndex = i;
            continue;
        }
        if (challenger.h === incumbent.h && challenger.order < incumbent.order) {
            bestIndex = i;
        }
    }
    const chosen = open[bestIndex];
    open.splice(bestIndex, 1);
    return chosen;
}

function skippedFrom(input: SearchInput, expanded: string[]): string[] {
    const skipped: string[] = [];
    for (const node of input.nodes) {
        if (!expanded.includes(node.id)) {
            skipped.push(node.id);
        }
    }
    return skipped;
}

function toCompare(walk: WalkResult): SearchCompareResult {
    return {
        path: walk.path,
        cost: walk.cost ?? 0,
        expanded: walk.expanded.length,
    };
}

function searchReason(walk: WalkResult, skippedNodes: string[]): string {
    if (!walk.found) {
        return 'No path from start to goal.';
    }
    const skipped =
        skippedNodes.length === 0
            ? 'No nodes were skipped.'
            : `${skippedNodes.join(', ')} skipped.`;
    return `A* found ${walk.path.join(' → ')} at cost ${walk.cost}. ${skipped}`;
}

function failedSearch(
    reason: string,
    errorCode: string,
    trace: EngineTraceEvent[],
): SearchResult {
    return {
        found: false,
        path: [],
        totalCost: null,
        expansionOrder: [],
        skippedNodes: [],
        reason,
        compare: null,
        trace,
        errorCode,
    };
}

export { searchShortestPath };
