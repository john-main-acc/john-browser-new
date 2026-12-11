export function SjenaruNotebookView() {
  return (
    <iframe
      src="/sjenaru-notebook.html"
      title="sjenaru notebook"
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        minHeight: 0,
        border: 0,
        background: '#eee9dc',
      }}
    />
  );
}
