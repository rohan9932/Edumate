import { View } from "react-native";
import { StatRing } from "@/components/common/StatRing";

export function RingsSection({
  tasks,
  habits,
}: {
  tasks: { done: number; total: number };
  habits: { done: number; total: number };
}) {
  return (
    <View className="flex-row justify-evenly py-5">
      <StatRing title="Tasks" {...tasks} />
      <StatRing title="Habits" colorKey="chart2" {...habits} />
    </View>
  );
}
