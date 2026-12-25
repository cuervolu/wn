import { useId } from 'react';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import { render } from 'pele';

function renderChart(chart: string, id: string) {
  try {
    return {
      wide: render(chart, { idPrefix: id }),
      narrow: render(chart, { idPrefix: `${id}narrow`, maxWidth: 320 }),
    };
  } catch {
    return null;
  }
}

export function Mermaid({ chart }: { chart: string }) {
  const result = renderChart(chart, useId());

  if (!result) {
    return (
      <CodeBlock title="Mermaid">
        <Pre className="px-4">{chart}</Pre>
      </CodeBlock>
    );
  }

  const { wide, narrow } = result;
  if (narrow.width >= wide.width) return <div dangerouslySetInnerHTML={{ __html: wide.svg }} />;

  return (
    <div className="@container">
      <div className="@max-[600px]:hidden" dangerouslySetInnerHTML={{ __html: wide.svg }} />
      <div className="@min-[600px]:hidden" dangerouslySetInnerHTML={{ __html: narrow.svg }} />
    </div>
  );
}
