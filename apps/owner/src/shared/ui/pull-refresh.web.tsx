// 웹 데모: react-native-web의 RefreshControl은 당김을 처리하지 않아(빈 View) 터치 당김을 직접 붙임
import { PullIndicator, usePullToRefresh } from "@eversync/ui/pull-to-refresh";

import type { PullRefreshProps } from "./pull-refresh-types";

export function PullRefresh({ refreshing, onRefresh, scrollId }: PullRefreshProps) {
  const pull = usePullToRefresh(onRefresh, () => document.getElementById(scrollId));
  return <PullIndicator pull={pull} refreshing={refreshing} />;
}
