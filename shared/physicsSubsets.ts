import type { ArticleRecord } from './knowledge.ts';
import { physicsSubsetsPart1 } from './physicsSubsetsPart1.ts';
import { physicsSubsetsPart2 } from './physicsSubsetsPart2.ts';
import { physicsSubsetsPart3 } from './physicsSubsetsPart3.ts';
import { physicsSubsetsPart4 } from './physicsSubsetsPart4.ts';

export const physicsSubsetArticles: ArticleRecord[] = [
  ...physicsSubsetsPart1,
  ...physicsSubsetsPart2,
  ...physicsSubsetsPart3,
  ...physicsSubsetsPart4,
];
