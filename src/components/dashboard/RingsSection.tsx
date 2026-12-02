import { View } from "react-native";
import { StatRing } from "@/components/common/StatRing";
import type { DashboardRingItem } from "@/hooks/dashboard/useDashboard";
import { cn } from "@/lib/utils";

export function RingsSection({ rings }: { rings: DashboardRingItem[] }) {
  const count = rings.length;
  const size = count <= 2 ? 96 : count === 3 ? 84 : 74;
  const strokeWidth = count <= 2 ? 9 : count === 3 ? 8 : 7;

  return (
    <View
      className={cn(
        "flex-row py-5",
        count >= 4 ? "justify-between" : "justify-evenly",
      )}
    >
      {rings.map((ring) => (
        <StatRing
          key={ring.id}
          title={ring.label}
          done={ring.done}
          total={ring.total}
          colorKey={ring.colorKey}
          size={size}
          strokeWidth={strokeWidth}
        />
      ))}
    </View>
  );
}
