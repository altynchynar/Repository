/**
 * Naming strategy implementations for different case styles
 */

import { NamingCase, NamingStrategy } from '../core/types';

/**
 * Utility function to split string into words
 */
function splitWords(input: string): string[] {
  // Handle different separators and camelCase/PascalCase
  return input
    .replace(/([a-z])([A-Z])/g, '$1 $2') // Split camelCase
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2') // Split PascalCase
    .replace(/[_\-./\\]/g, ' ') // Replace separators with spaces
    .split(/\s+/)
    .filter(word => word.length > 0)
    .map(word => word.toLowerCase());
}

/**
 * Camel case strategy (firstWordLowerRestCapitalized)
 */
export const camelCaseStrategy: NamingStrategy = {
  name: 'Camel Case',
  case: NamingCase.CAMEL_CASE,
  transform: (input: string): string => {
    const words = splitWords(input);
    if (words.length === 0) return '';
    return words[0] + words.slice(1).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
  },
  validate: (input: string): boolean => {
    return /^[a-z][a-zA-Z0-9]*$/.test(input);
  },
};

/**
 * Pascal case strategy (AllWordsCapitalized)
 */
export const pascalCaseStrategy: NamingStrategy = {
  name: 'Pascal Case',
  case: NamingCase.PASCAL_CASE,
  transform: (input: string): string => {
    const words = splitWords(input);
    return words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
  },
  validate: (input: string): boolean => {
    return /^[A-Z][a-zA-Z0-9]*$/.test(input);
  },
};

/**
 * Snake case strategy (words_separated_by_underscores)
 */
export const snakeCaseStrategy: NamingStrategy = {
  name: 'Snake Case',
  case: NamingCase.SNAKE_CASE,
  transform: (input: string): string => {
    const words = splitWords(input);
    return words.join('_');
  },
  validate: (input: string): boolean => {
    return /^[a-z][a-z0-9_]*$/.test(input);
  },
};

/**
 * Kebab case strategy (words-separated-by-hyphens)
 */
export const kebabCaseStrategy: NamingStrategy = {
  name: 'Kebab Case',
  case: NamingCase.KEBAB_CASE,
  transform: (input: string): string => {
    const words = splitWords(input);
    return words.join('-');
  },
  validate: (input: string): boolean => {
    return /^[a-z][a-z0-9-]*$/.test(input);
  },
};

/**
 * Constant case strategy (WORDS_SEPARATED_BY_UNDERSCORES)
 */
export const constantCaseStrategy: NamingStrategy = {
  name: 'Constant Case',
  case: NamingCase.CONSTANT_CASE,
  transform: (input: string): string => {
    const words = splitWords(input);
    return words.map(w => w.toUpperCase()).join('_');
  },
  validate: (input: string): boolean => {
    return /^[A-Z][A-Z0-9_]*$/.test(input);
  },
};

/**
 * Dot case strategy (words.separated.by.dots)
 */
export const dotCaseStrategy: NamingStrategy = {
  name: 'Dot Case',
  case: NamingCase.DOT_CASE,
  transform: (input: string): string => {
    const words = splitWords(input);
    return words.join('.');
  },
  validate: (input: string): boolean => {
    return /^[a-z][a-z0-9.]*$/.test(input);
  },
};

/**
 * Path case strategy (words/separated/by/slashes)
 */
export const pathCaseStrategy: NamingStrategy = {
  name: 'Path Case',
  case: NamingCase.PATH_CASE,
  transform: (input: string): string => {
    const words = splitWords(input);
    return words.join('/');
  },
  validate: (input: string): boolean => {
    return /^[a-z][a-z0-9/]*$/.test(input);
  },
};

/**
 * Train case strategy (Words-Separated-By-Hyphens)
 */
export const trainCaseStrategy: NamingStrategy = {
  name: 'Train Case',
  case: NamingCase.TRAIN_CASE,
  transform: (input: string): string => {
    const words = splitWords(input);
    return words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('-');
  },
  validate: (input: string): boolean => {
    return /^[A-Z][a-zA-Z0-9-]*$/.test(input);
  },
};

/**
 * Lower case strategy (alllowercase)
 */
export const lowerCaseStrategy: NamingStrategy = {
  name: 'Lower Case',
  case: NamingCase.LOWER_CASE,
  transform: (input: string): string => {
    return input.toLowerCase().replace(/[^a-z0-9]/g, '');
  },
  validate: (input: string): boolean => {
    return /^[a-z0-9]+$/.test(input);
  },
};

/**
 * Upper case strategy (ALLUPPERCASE)
 */
export const upperCaseStrategy: NamingStrategy = {
  name: 'Upper Case',
  case: NamingCase.UPPER_CASE,
  transform: (input: string): string => {
    return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  },
  validate: (input: string): boolean => {
    return /^[A-Z0-9]+$/.test(input);
  },
};

/**
 * Registry of all available naming strategies
 */
export const NAMING_STRATEGIES: Map<NamingCase, NamingStrategy> = new Map([
  [NamingCase.CAMEL_CASE, camelCaseStrategy],
  [NamingCase.PASCAL_CASE, pascalCaseStrategy],
  [NamingCase.SNAKE_CASE, snakeCaseStrategy],
  [NamingCase.KEBAB_CASE, kebabCaseStrategy],
  [NamingCase.CONSTANT_CASE, constantCaseStrategy],
  [NamingCase.DOT_CASE, dotCaseStrategy],
  [NamingCase.PATH_CASE, pathCaseStrategy],
  [NamingCase.TRAIN_CASE, trainCaseStrategy],
  [NamingCase.LOWER_CASE, lowerCaseStrategy],
  [NamingCase.UPPER_CASE, upperCaseStrategy],
]);

/**
 * Get a naming strategy by case type
 */
export function getStrategy(namingCase: NamingCase): NamingStrategy | undefined {
  return NAMING_STRATEGIES.get(namingCase);
}

/**
 * Detect the naming case of a string
 */
export function detectCase(input: string): NamingCase | null {
  for (const [caseType, strategy] of NAMING_STRATEGIES.entries()) {
    if (strategy.validate(input)) {
      return caseType;
    }
  }
  return null;
}

/**
 * Convert between different naming cases
 */
export function convertCase(input: string, targetCase: NamingCase): string {
  const strategy = getStrategy(targetCase);
  if (!strategy) {
    throw new Error(`Unknown naming case: ${targetCase}`);
  }
  return strategy.transform(input);
}
