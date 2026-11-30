import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { writingSnapshot } from '@/data/writing';
import { fetchSubstackWriting } from '@/lib/substack';
import { loadLocalMarkdownPosts, mergeWritingPosts } from '@/lib/writing';
import { WritingDataSchema } from '@/lib/writing-schema';

export async function POST(request: NextRequest) {
  const configuredSecret = process.env.WRITING_SYNC_SECRET;
  if (configuredSecret) {
    const authHeader = request.headers.get('authorization');
    const bearer = authHeader?.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : null;
    if (bearer !== configuredSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const freshSubstack = await fetchSubstackWriting();
    const localPosts = loadLocalMarkdownPosts();
    const mergedPosts = mergeWritingPosts(
      freshSubstack.posts,
      writingSnapshot.posts,
      localPosts
    );

    const validated = WritingDataSchema.parse({
      lastSyncedAt: freshSubstack.lastSyncedAt,
      publication: freshSubstack.publication,
      posts: mergedPosts,
    });

    revalidateTag('substack-writing', 'max');
    revalidatePath('/writing');
    revalidatePath('/writing/[slug]', 'page');
    revalidatePath('/writing/feed.xml');

    return NextResponse.json({
      ok: true,
      syncMode: 'live',
      ...validated,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to sync from Substack',
      },
      { status: 502 }
    );
  }
}
