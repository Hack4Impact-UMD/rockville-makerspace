import type { ReactNode } from "react";
import type { PurposeId } from "@frontend/lib/purposes.ts";
import handHeartIcon from "@frontend/assets/icons/hand-heart.svg";
import eventIcon from "@frontend/assets/icons/event.svg";
import peopleIcon from "@frontend/assets/icons/people.svg";
import treeIcon from "@frontend/assets/icons/tree.svg";
import flagIcon from "@frontend/assets/icons/flag.svg";

/** Purpose cards, in the order the check-out screen shows them. */
export const PURPOSE_OPTIONS: {
  id: PurposeId;
  title: string;
  icon: ReactNode;
}[] = [
  {
    id: "volunteering",
    title: "Volunteering",
    icon: <img src={handHeartIcon} alt="" />,
  },
  { id: "event", title: "Event", icon: <img src={eventIcon} alt="" /> },
  {
    id: "guest-of-member",
    title: "Guest of Member",
    icon: <img src={peopleIcon} alt="" />,
  },
  {
    id: "seed-library",
    title: "Seed library",
    icon: <img src={treeIcon} alt="" />,
  },
  { id: "tour", title: "Tour", icon: <img src={flagIcon} alt="" /> },
];
