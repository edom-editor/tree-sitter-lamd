(comment) @comment

(char_literal) @string

[
  "data"
  "where"
  "type"
  "let"
  "in"
  "case"
  "of"
  "module"
  "import"
  "open"
  "as"
] @keyword

[
  "λ"
  "\\"
] @keyword.function

(injection) @constructor.builtin
(case ["inl" "inr"] @constructor.builtin)

[
  (unit)
  (top)
  (bottom)
] @constant.builtin

(grammar_kind) @type.builtin

[
  "⊗"
  "×"
  "⊕"
  "&"
  "⊸"
  "-o"
  "⟜"
  "o-"
  "→"
  "->"
  "+"
  "*"
  "↑"
  "↓"
  (sigma)
  "π"
  "|"
  "="
] @operator

[
  "("
  ")"
  "["
  "]"
  "⌈"
  "⌉"
] @punctuation.bracket

[
  ","
  ":"
  ";"
  "."
] @punctuation.delimiter

((name) @number
  (#match? @number "^[0-9]+$"))

((name) @type
  (#match? @type "^[A-Z]"))

(variable) @variable.parameter

(data_declaration name: (name) @type.definition)
(data_declaration "=" (name) @constructor)
(type_declaration name: (name) @type.definition)
(constructor name: (name) @constructor)
(signature name: (name) @function)
(clause name: (name) @function)
(projection field: (name) @property)
(module_header name: (_) @module)
(import module: (_) @module)
(import alias: (name) @module)
