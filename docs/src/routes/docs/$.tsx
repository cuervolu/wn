import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { createServerFn } from '@tanstack/react-start';
import { docsClient, slugsToMarkdownPath, source } from '@/lib/source';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { baseOptions } from '@/lib/layout.shared';
import { gitConfig } from '@/lib/shared';
import { useFumadocsLoader } from 'fumadocs-core/source/client';
import { Suspense, use } from 'react';
import { useMDXComponents } from '@/components/mdx';
import { DocsTocCard } from '@/components/docs/toc-card';

export const Route = createFileRoute('/docs/$')({
  component: Page,
  loader: async ({ params }) => {
    const slugs = params._splat?.split('/') ?? [];
    const data = await loader({ data: slugs });
    await docsClient.getPage(data.path)?.preload();
    return data;
  },
});

const loader = createServerFn({
  method: 'GET',
})
  .validator((slugs: string[]) => slugs)
  .handler(async ({ data: slugs }) => {
    const page = source.getPage(slugs);
    if (!page) throw notFound();

    return {
      path: page.path,
      title: page.data.title,
      description: page.data.description,
      markdownUrl: slugsToMarkdownPath(page.slugs).url,
      pageTree: await source.serializePageTree(source.getPageTree()),
    };
  });

type ContentProps = {
  path: string;
  title: string;
  description?: string;
  markdownUrl: string;
};

function Content({ path, title, description, markdownUrl }: ContentProps) {
  const page = docsClient.getPage(path);
  if (!page) throw new Error(`Página desconocida: ${path}`);

  const { toc } = use(page.load());
  const MDX = page.body;

    return (
      <DocsPage
        className="wn-docs-page"
        toc={toc}
        breadcrumb={{ enabled: false }}
        footer={{ enabled: false }}
        tableOfContent={{ footer: <DocsTocCard /> }}
        tableOfContentPopover={{ footer: <DocsTocCard /> }}
      >
        <DocsTitle>{title}</DocsTitle>
        <DocsDescription>{description}</DocsDescription>
        <div className="wn-docs-actions">
          <MarkdownCopyButton markdownUrl={markdownUrl}>Copiar Markdown</MarkdownCopyButton>
          <ViewOptionsPopover
            className="wn-docs-actions__popover"
            markdownUrl={markdownUrl}
            githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/docs/${path}`}
          >
            Abrir
          </ViewOptionsPopover>
        </div>
        <DocsBody className="wn-docs-body">
          <MDX components={useMDXComponents()} />
        </DocsBody>
      </DocsPage>
    );
}

function Page() {
  const { pageTree, ...content } = useFumadocsLoader(Route.useLoaderData());

  return (
    <DocsLayout {...baseOptions()} tree={pageTree} containerProps={{ className: 'wn-docs-layout' }}>
      <Link to={content.markdownUrl} hidden />
      <Suspense><Content {...content} /></Suspense>
    </DocsLayout>
  );
}
