export function Words({ id, text }: { id: string; text: string }) {
  let wordIndex = 0;
  return (
    <span data-words={id}>
      {text.split(/(\s+)/).map((part, index) =>
        part.trim() ? (
          <span className="word" data-w={`${id}-${wordIndex++}`} key={`${part}-${index}`}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </span>
  );
}
