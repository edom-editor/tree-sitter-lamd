# tree-sitter-lamd

A [tree-sitter](https://tree-sitter.github.io/) grammar for LambekD's surface syntax, the
`.lamd` files of the LambekD project: data declarations and their layout, type signatures
and clauses, terms, modules and imports.

The generated parser (`src/`) is committed, so the grammar builds without the tree-sitter
CLI.

## Using it

- **Rust**: a git dependency; the crate exports `LANGUAGE`, `NODE_TYPES` and
  `HIGHLIGHTS_QUERY`.

  ```toml
  tree-sitter-lamd = { git = "https://github.com/edom-editor/tree-sitter-lamd" }
  ```

- **Emacs** 29+: add the recipe and run `M-x treesit-install-language-grammar RET lamd`.

  ```elisp
  (add-to-list 'treesit-language-source-alist
               '(lamd "https://github.com/edom-editor/tree-sitter-lamd" nil "src"))
  ```

- **edom** compiles this grammar in; its `lamd-ts-mode` highlights `.lamd` files, and the
  package [edom-lamd](https://github.com/edom-editor/edom-lamd) builds on it.

## Developing

```sh
tree-sitter generate   # after editing grammar.js; commit src/ with it
tree-sitter test       # the corpus in test/corpus and the highlight assertions in test/highlight
cargo test             # the Rust binding loads the grammar and compiles the highlight query
```

## License

MIT; see [LICENSE](LICENSE).
