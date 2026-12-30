import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  type ReactNode,
  type ReactElement,
} from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SelectTrigger } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
export function AdminField({ label, children }: { label: string; children: ReactNode }) {
  const generated = useId();
  let target = generated;
  let linked = false;
  const connect = (nodes: ReactNode): ReactNode =>
    Children.map(nodes, (node) => {
      if (!isValidElement(node)) return node;
      const element = node as ReactElement<{ id?: string; children?: ReactNode }>;
      if (
        !linked &&
        (["input", "textarea", "select"].includes(String(node.type)) ||
          node.type === Input ||
          node.type === Textarea ||
          node.type === SelectTrigger)
      ) {
        linked = true;
        target = element.props.id || generated;
        return cloneElement(element, { id: target });
      }
      return element.props.children
        ? cloneElement(element, {}, connect(element.props.children))
        : node;
    });
  const fields = connect(children);
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs" htmlFor={linked ? target : undefined}>
        {label}
      </Label>
      {fields}
    </div>
  );
}
