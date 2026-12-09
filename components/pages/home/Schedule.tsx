import { getScheduleEvents } from "@/lib/schedule";
import ScheduleClient from "./ScheduleClient";

export default async function Schedule() {
  const events = await getScheduleEvents();
  return <ScheduleClient events={events} />;
}

