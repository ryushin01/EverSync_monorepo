export interface PullRefreshProps {
  refreshing: boolean;
  onRefresh: () => void;
  /** 당김을 받을 스크롤 영역의 nativeID(웹에서는 id) */
  scrollId: string;
}
