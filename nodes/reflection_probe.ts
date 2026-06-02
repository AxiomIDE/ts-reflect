import { ProbeMsg } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';

/**
 * ReflectionProbe — reads the running flow graph (ADR-050) and surfaces the
 * dispatch condition of the first conditional edge as `field:op:operands`,
 * exactly as the SDK materialized it from the worker's reflection bundle
 * (ADR-055 / condition_summary, L3.8). Returns "cond=NONE" when no conditional
 * edge is present, which is the negative control the e2e test asserts.
 *
 * @param ax - Platform context (ADR-001): ax.log, ax.secrets, ax.agent,
 *   ax.reflection, ax.mutation. Node code never talks to the platform directly.
 */
export function reflectionProbe(ax: AxiomContext, input: ProbeMsg): ProbeMsg {
  ax.log.info('ReflectionProbe handling');
  let summary = 'cond=NONE';
  for (const edge of ax.reflection.flow.edges) {
    const cs = edge.conditionSummary;
    if (cs) {
      summary = `${cs.field}:${cs.op}:${cs.operands.join(',')}`;
      break;
    }
  }
  const out = new ProbeMsg();
  out.setText(summary);
  out.setValue(input.getValue());
  return out;
}
