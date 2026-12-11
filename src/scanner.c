#include "tree_sitter/parser.h"

#include <stdbool.h>
#include <stdint.h>

enum TokenType { DECL_SEP, LINE_SEP };

void *tree_sitter_lamd_external_scanner_create(void) { return NULL; }

/* The scanner keeps no state. */
void tree_sitter_lamd_external_scanner_destroy(void *payload) { (void)payload; }

unsigned tree_sitter_lamd_external_scanner_serialize(void *payload,
                                                     char *buffer) {
  (void)payload;
  (void)buffer;
  return 0;
}

void tree_sitter_lamd_external_scanner_deserialize(void *payload,
                                                   const char *buffer,
                                                   unsigned length) {
  (void)payload;
  (void)buffer;
  (void)length;
}

static bool is_name_char(int32_t c) {
  return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') ||
         (c >= '0' && c <= '9') || c == '_';
}

/* SelfHost's layout: a newline run ending at column 0 separates
   declarations; one ending in indentation continues the declaration.
   Inside a data body, an indented line that starts with a name begins
   the next constructor. Lines starting with `--` are transparent. */
bool tree_sitter_lamd_external_scanner_scan(void *payload, TSLexer *lexer,
                                            const bool *valid_symbols) {
  (void)payload;
  if (!valid_symbols[DECL_SEP] && !valid_symbols[LINE_SEP]) return false;
  while (lexer->lookahead == ' ' || lexer->lookahead == '\t' ||
         lexer->lookahead == '\r')
    lexer->advance(lexer, true);
  if (lexer->lookahead != '\n') return false;
  bool column0 = false;
  while (lexer->lookahead == '\n' || lexer->lookahead == ' ' ||
         lexer->lookahead == '\t' || lexer->lookahead == '\r') {
    column0 = lexer->lookahead == '\n';
    lexer->advance(lexer, true);
  }
  if (lexer->eof(lexer)) return false;
  if (lexer->lookahead == '-') {
    lexer->mark_end(lexer);
    lexer->advance(lexer, false);
    if (lexer->lookahead == '-') return false;
  } else {
    lexer->mark_end(lexer);
  }
  if (column0 && valid_symbols[DECL_SEP]) {
    lexer->result_symbol = DECL_SEP;
    return true;
  }
  if (!column0 && valid_symbols[LINE_SEP] && is_name_char(lexer->lookahead)) {
    lexer->result_symbol = LINE_SEP;
    return true;
  }
  return false;
}
