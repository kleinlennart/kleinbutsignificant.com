import type { APIContext } from 'astro';
import { getWriting, type Post } from '../../lib/content';
import { markdownCopy } from '../../lib/markdown';

export async function getStaticPaths() {
  const posts = await getWriting();
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}

export const GET = ({ props, site }: APIContext<{ post: Post }>) =>
  markdownCopy(props.post, `/writing/${props.post.id}/`, site!);
