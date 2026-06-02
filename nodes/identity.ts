import { ProbeMsg } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';

/**
 * Identity — echoes the input ProbeMsg through unchanged so the downstream
 * conditional edge evaluates against this node's output (text) and the
 * ReflectionProbe node runs on the matching branch.
 *
 * @param ax - Platform context (ADR-001): ax.log, ax.secrets, ax.agent,
 *   ax.reflection, ax.mutation. Node code never talks to the platform directly.
 */
export function identity(ax: AxiomContext, input: ProbeMsg): ProbeMsg {
  ax.log.info('Identity handling');
  const out = new ProbeMsg();
  out.setText(input.getText());
  out.setValue(input.getValue());
  return out;
}
