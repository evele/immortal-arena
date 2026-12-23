declare const process: {
  argv: string[];
};

declare const Bun: {
  stdin: { text(): Promise<string> };
  file(path: string): { text(): Promise<string> };
  write(path: string, contents: string): Promise<number>;
};
