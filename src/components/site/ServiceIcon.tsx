import { Drill, Hammer, PaintRoller, Wrench } from "lucide-react";
import type { Service } from "@/content/services";

type ServiceIconProps = {
  icon: Service["icon"];
  size?: number;
  strokeWidth?: number;
};

export function ServiceIcon({
  icon,
  size = 28,
  strokeWidth = 1.8,
}: ServiceIconProps) {
  const props = { size, strokeWidth, "aria-hidden": true as const };
  if (icon === "paint") return <PaintRoller {...props} />;
  if (icon === "repair") return <Wrench {...props} />;
  if (icon === "installation") return <Drill {...props} />;
  return <Hammer {...props} />;
}
