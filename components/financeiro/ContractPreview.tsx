export function ContractPreview({ content }: { content: string }) {
  return (
    <div className="whitespace-pre-wrap rounded-md border border-border bg-muted/30 p-4 font-mono text-xs leading-relaxed">
      {content}
    </div>
  );
}
