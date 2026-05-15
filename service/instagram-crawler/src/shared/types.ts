export interface InstagramRawPost {
  id: string;
  shortcode: string;
  edge_media_to_caption: { edges: Array<{ node: { text: string } }> };
  taken_at_timestamp: number;
  edge_media_preview_like: { count: number };
  edge_media_to_comment: { count: number };
  display_url: string;
  owner: { id: string; username: string };
  is_video: boolean;
  video_url?: string;
  edge_sidecar_to_children?: {
    edges: Array<{
      node: {
        id: string;
        display_url: string;
        is_video: boolean;
        video_url?: string;
      };
    }>;
  };
}

export interface CrawlResult {
  posts: InstagramRawPost[];
  hasNextPage: boolean;
  endCursor: string | null;
}
