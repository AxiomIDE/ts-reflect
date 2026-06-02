// TESTS — delete this block when done ─────────────────────────────────────────
// Tests are required to publish this package. The publish pipeline runs your
// tests as a quality gate — a package will not be published if tests fail or
// do not meet the minimum requirements.
//
// Requirements checked before publishing:
//   - At least one test per node
//   - All tests must pass
//   - Output fields must be meaningfully asserted — not just type-checked
//
// The generated test below is a starting point. Replace the TODO comment with
// real assertions that verify your node returns correct data for known inputs.
// Think: given a specific input, what should the output fields contain?
//
// Run your tests locally at any time:
//   axiom test

import { ProbeMsg } from '../gen/messages_pb';
import { reflectionProbe } from './reflection_probe';
import { AxiomContext, AxiomLogger, AxiomAgent, AxiomAgentMemory, AxiomSessionMemory, AxiomSessionHistory, AxiomSecrets, AxiomReflection, AxiomMutation } from '../gen/axiomContext';

const testSessionHistory: AxiomSessionHistory = {
  last: async (_n: number) => [],
  append: async (_role: string, _content: string) => {},
};

const testSessionMemory: AxiomSessionMemory = {
  search: async (_query: string, _limit?: number) => [],
  write: async (_content: string, _importance?: number) => '',
  history: () => testSessionHistory,
  end: async () => {},
};

const testAgentMemory: AxiomAgentMemory = {
  session: (_sessionId: string) => testSessionMemory,
  search: async (_query: string, _limit?: number) => [],
  write: async (_content: string, _importance?: number) => '',
};

const testAgent: AxiomAgent = {
  memory: testAgentMemory,
};

// Empty reflection — no running graph in a unit test. Override edges/nodes in a
// specific test if your node reads ax.reflection.flow.* (ADR-050/055).
const testReflection: AxiomReflection = {
  flow: {
    nodes: [],
    edges: [],
    loopEdges: [],
    position: { currentInstance: 0, depth: 0, loopIterations: {}, subflowStackGraphIds: [] },
    graphId: '',
  },
};

// Minimal mutation mock (ADR-051/054). If your node is mutation-capable,
// replace these with a recorder (e.g. push into an array you assert on) to
// verify it called addNode / addEdge with the expected package + condition.
const testMutation: AxiomMutation = {
  flow: {
    addNode: (_packageName: string, _packageVersion: string) => 0,
    addEdge: (_srcInstance: number, _dstInstance: number) => {},
  },
};

const testContext: AxiomContext = {
  log: {
    debug: () => {},
    info: () => {},
    warn: () => {},
    error: () => {},
  } satisfies AxiomLogger,
  secrets: {
    get: (_name: string): [string, boolean] => ['', false],
  } satisfies AxiomSecrets,
  agent: testAgent,
  executionId: 'test-execution-id',
  flowId: 'test-flow-id',
  tenantId: 'test-tenant-id',
  reflection: testReflection,
  mutation: testMutation,
};

describe('ReflectionProbe', () => {
  // Bug class: probe doesn't read the graph / mis-handles the no-edge case.
  it('returns cond=NONE when the running flow has no conditional edge', () => {
    const input = new ProbeMsg();
    input.setValue(7);
    const result = reflectionProbe(testContext, input);
    expect(result.getText()).toBe('cond=NONE');
    // value passes through untouched.
    expect(result.getValue()).toBe(7);
  });

  // Bug class: probe ignores conditionSummary, or formats field:op:operands wrong.
  it('surfaces the first conditional edge as field:op:operands', () => {
    const ctx: AxiomContext = {
      ...testContext,
      reflection: {
        flow: {
          ...testReflection.flow,
          edges: [
            // a plain edge first — must be skipped (no conditionSummary).
            { srcInstance: 0, dstInstance: 1, isLoop: false } as never,
            {
              srcInstance: 1,
              dstInstance: 2,
              isLoop: false,
              conditionSummary: { field: 'text', op: 'EQ', operands: ['go'] },
            } as never,
          ],
        },
      },
    };
    const result = reflectionProbe(ctx, new ProbeMsg());
    expect(result.getText()).toBe('text:EQ:go');
  });
});
