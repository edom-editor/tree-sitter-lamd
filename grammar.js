/**
 * @file LambekD surface syntax (.lamd), as parsed by SelfHost
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  binder: 0,
  arrow: 1,
  lolli: 2,
  plus: 3,
  oplus: 4,
  amp: 5,
  tensor: 6,
  prefix: 7,
  app: 8,
  postfix: 9,
};

const commaSep1 = (rule) => seq(rule, repeat(seq(',', rule)));

module.exports = grammar({
  name: 'lamd',

  extras: $ => [/[ \t\r\n]/, $.comment],

  externals: $ => [$._decl_sep, $._line_sep],

  word: $ => $.name,

  conflicts: $ => [],

  rules: {
    source_file: $ => seq(
      optional($._decl_sep),
      optional(seq($._item, repeat(seq($._decl_sep, $._item)))),
    ),

    _item: $ => choice(
      $.module_header,
      $.import,
      $.data_declaration,
      $.type_declaration,
      $.signature,
      $.clause,
    ),

    module_header: $ => seq(
      'module',
      field('name', $._module_name),
      repeat($.binder),
      'where',
    ),

    import: $ => seq(
      optional('open'),
      'import',
      field('module', $._module_name),
      repeat(field('argument', $._prefix_level)),
      optional(seq('as', field('alias', $.name))),
    ),

    _module_name: $ => choice($.name, $.qualified_name),

    data_declaration: $ => seq(
      'data',
      field('name', $.name),
      choice(
        seq(
          repeat($.binder),
          ':',
          field('kind', $._expr),
          'where',
          repeat(seq($._line_sep, $.constructor)),
        ),
        seq('=', $.name, repeat(seq('|', $.name))),
      ),
    ),

    constructor: $ => seq(field('name', $.name), ':', field('type', $._expr)),

    type_declaration: $ => seq(
      'type',
      field('name', $.name),
      repeat($.binder),
      '=',
      field('body', $._expr),
    ),

    signature: $ => seq(field('name', $.name), ':', field('type', $._expr)),

    clause: $ => seq(
      field('name', $.name),
      repeat($._pattern),
      '=',
      field('body', $._expr),
    ),

    _pattern: $ => choice(alias($.name, $.variable), $.pattern_tuple),

    pattern_tuple: $ => seq(
      '(',
      optional(commaSep1(seq(
        alias($.name, $.variable),
        repeat($._pattern),
      ))),
      ')',
    ),

    _expr: $ => choice(
      $.binary,
      $.lambda,
      $.let,
      $.case,
      $.big_operator,
      $._app_level,
    ),

    binary: $ => {
      const table = [
        [prec.right, PREC.arrow, choice('→', '->')],
        [prec.right, PREC.lolli, choice('⊸', '-o', '⟜', 'o-')],
        [prec.left, PREC.plus, '+'],
        [prec.right, PREC.oplus, '⊕'],
        [prec.right, PREC.amp, '&'],
        [prec.right, PREC.tensor, choice('⊗', '×')],
      ];
      return choice(...table.map(([assoc, p, op]) => assoc(p, seq(
        field('left', $._expr),
        field('operator', op),
        field('right', $._expr),
      ))));
    },

    lambda: $ => prec.right(PREC.binder, seq(
      choice('λ', '\\'),
      optional(choice('&', '⟜', 'o-')),
      alias($.name, $.variable),
      '.',
      field('body', $._expr),
    )),

    let: $ => prec.right(PREC.binder, seq(
      'let',
      repeat1(choice(
        alias($.name, $.variable),
        $.pattern_tuple,
        $.sigma,
        '↓',
      )),
      '=',
      field('value', $._expr),
      'in',
      field('body', $._expr),
    )),

    case: $ => prec.right(PREC.binder, seq(
      'case',
      field('scrutinee', $._expr),
      'of',
      'inl', alias($.name, $.variable), choice('→', '->'), $._expr,
      ';',
      'inr', alias($.name, $.variable), choice('→', '->'), $._expr,
    )),

    big_operator: $ => prec.right(PREC.binder, seq(
      field('operator', choice('&', '⊕')),
      '[',
      repeat1(alias($.name, $.variable)),
      ':',
      $._expr,
      ']',
      field('body', $._expr),
    )),

    _app_level: $ => choice($.application, $._prefix_level),

    application: $ => prec.left(PREC.app, seq(
      field('function', $._app_level),
      field('argument', $._prefix_level),
    )),

    _prefix_level: $ => choice($.shift, $._postfix_level),

    shift: $ => prec(PREC.prefix, seq(
      field('operator', choice('↑', '↓')),
      $._prefix_level,
    )),

    _postfix_level: $ => choice($.star, $.projection, $._atom),

    star: $ => prec(PREC.postfix, seq($._postfix_level, '*')),

    projection: $ => prec(PREC.postfix, seq(
      $._postfix_level,
      '.',
      'π',
      field('field', $.name),
    )),

    _atom: $ => choice(
      $.name,
      $.qualified_name,
      $.char_literal,
      $.unit,
      $.top,
      $.bottom,
      $.grammar_kind,
      $.injection,
      $.sigma,
      $.parenthesized,
      $.binder,
      $.ceiling,
    ),

    sigma: _ => 'σ',
    unit: _ => 'I',
    top: _ => '⊤',
    bottom: _ => '⊥',
    grammar_kind: _ => 'L',
    injection: _ => choice('inl', 'inr'),

    parenthesized: $ => seq('(', optional(commaSep1($._expr)), ')'),

    binder: $ => seq(
      '(',
      field('name', alias($.name, $.variable)),
      ':',
      field('type', $._expr),
      ')',
    ),

    ceiling: $ => seq('⌈', $._expr, '⌉'),

    char_literal: _ => token(seq('\'', /[^'\n]*/, '\'')),

    name: _ => /[A-Za-z0-9_][A-Za-z0-9_']*/,

    qualified_name: _ => token(seq(
      /[A-Z][A-Za-z0-9_']*/,
      repeat1(seq('.', /[A-Za-z0-9_][A-Za-z0-9_']*/)),
    )),

    comment: _ => token(seq('--', /.*/)),
  },
});
