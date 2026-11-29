import { useEffect } from "react";
import { Navigate, useLocation, useParams } from "react-router-dom";

// Launch links, one per community: bhaglabs.com/go/reddit, /go/yc, ...
//
// A short link for a post or a comment that lands on the home page tagged with
// where it was shared. The home page hands the tags (and any ?code=) on to the
// app, where they follow the visitor through sign-up to purchase. Anything
// already on the link wins, so /go/reddit?utm_campaign=ama&code=REDDIT works.
const CHANNELS: Record<string, [source: string, medium: string]> = {
  reddit: ["reddit", "community"],
  fb: ["facebook", "community"],
  yc: ["yc", "community"],
  discord: ["discord", "community"],
  hn: ["hackernews", "community"],
  ih: ["indiehackers", "community"],
  x: ["x", "social"],
  li: ["linkedin", "social"],
};

export const Go = () => {
  const { channel = "" } = useParams();
  const { search } = useLocation();
  const [source, medium] = CHANNELS[channel.toLowerCase()] ?? [channel.toLowerCase().slice(0, 40), "community"];
  const q = new URLSearchParams(search);
  if (!q.get("utm_source")) q.set("utm_source", source || "share");
  if (!q.get("utm_medium")) q.set("utm_medium", medium);
  if (!q.get("utm_campaign")) q.set("utm_campaign", "launch");
  return <Navigate to={`/?${q.toString()}`} replace />;
};

// The legal pages live with the app now, so there is one privacy policy and one
// set of terms for the product instead of two drafts that disagreed.
export const ToApp = ({ path }: { path: string }) => {
  useEffect(() => {
    window.location.replace(`https://app.bhaglabs.com${path}`);
  }, [path]);
  return null;
};
