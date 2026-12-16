import type { Camera, User } from "@/shared/api/types";
import { demoServers } from "@/shared/config/servers";

// Условные серверы. Пароли лежат в открытом виде, потому что защищать здесь нечего.

export interface DemoAccount {
  user: User;
  password: string;
}

interface DemoServerData {
  cameras: Camera[];
  /** От него зависят сгенерированные события, поэтому у серверов они разные. */
  seed: number;
  accounts: DemoAccount[];
}

type DemoServerId = (typeof demoServers)[number]["id"];

const data: Record<DemoServerId, DemoServerData> = {
  parking: {
    seed: 20261215,
    cameras: [
      { id: "cam_1", name: "Въезд" },
      { id: "cam_2", name: "Парковка, север" },
      { id: "cam_3", name: "Парковка, юг" },
    ],
    accounts: [
      {
        user: { id: "usr_1", login: "operator", name: "Оператор парковки", role: "operator" },
        password: "parking-demo",
      },
      {
        user: { id: "usr_2", login: "researcher", name: "Исследователь", role: "researcher" },
        password: "parking-demo",
      },
    ],
  },
  warehouse: {
    seed: 20261216,
    cameras: [
      { id: "cam_1", name: "Ворота" },
      { id: "cam_2", name: "Периметр" },
      { id: "cam_3", name: "Погрузка" },
      { id: "cam_4", name: "Стеллажи" },
    ],
    accounts: [
      {
        user: { id: "usr_1", login: "guard", name: "Охранник склада", role: "operator" },
        password: "warehouse-demo",
      },
    ],
  },
};

export const mockServers = demoServers.map((server) => ({ ...server, ...data[server.id] }));

export type MockServer = (typeof mockServers)[number];
