import { permanentRedirect } from "next/navigation";

export default function OfflineGamesIndexPage() {
  permanentRedirect("/games");
}
