// app/(tabs)/_layout.tsx — Bottom tab navigator
import { Tabs } from "expo-router";
import { C } from "../../src/components/theme";
import { useApp } from "../../src/store";
import { View, Text } from "react-native";

function TabIcon({ emoji, focused, badge }: { emoji:string; focused:boolean; badge?:number }) {
  return (
    <View style={{ alignItems:"center" }}>
      <Text style={{ fontSize:20, opacity: focused ? 1 : 0.4 }}>{emoji}</Text>
      {!!badge && (
        <View style={{
          position:"absolute", top:-4, right:-8,
          backgroundColor:C.gold, borderRadius:10,
          minWidth:16, height:16,
          justifyContent:"center", alignItems:"center",
          paddingHorizontal:3,
        }}>
          <Text style={{ fontSize:9, fontWeight:"900", color:"#000" }}>{badge}</Text>
        </View>
      )}
    </View>
  );
}

export default function TabsLayout() {
  const queue = useApp((s) => s.queue);

  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor:    C.s1,
        borderTopColor:     C.b,
        borderTopWidth:     1,
        height:             58,
        paddingBottom:      8,
      },
      tabBarActiveTintColor:   C.gold,
      tabBarInactiveTintColor: C.t3,
      tabBarLabelStyle: { fontSize:10, fontWeight:"700" },
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Bosh",
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🏠" focused={focused} badge={queue.length || undefined} />
          ),
        }}
      />
      <Tabs.Screen
        name="logs"
        options={{
          title: "Tarix",
          tabBarIcon: ({ focused }) => <TabIcon emoji="📋" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Sozlamalar",
          tabBarIcon: ({ focused }) => <TabIcon emoji="⚙️" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
