import { describe, expect, it } from 'vitest';

import { atxHeadings } from './markdown-headings.js';

describe('atxHeadings', () => {
  it('returns the ATX headings with their line numbers and skips fenced code', () => {
    const content = [
      '# Title',
      'prose',
      '```md',
      '## not a heading, it is quoted',
      '```',
      '### Real',
      '~~~~',
      '# still fenced, a tilde fence',
      '```',
      '# still fenced: a shorter backtick fence does not close a tilde fence',
      '~~~~',
      '#### Last',
      '#NoSpace is not a heading',
    ].join('\n');
    expect(atxHeadings(content)).toEqual([
      { line: 1, text: '# Title' },
      { line: 6, text: '### Real' },
      { line: 12, text: '#### Last' },
    ]);
  });

  it('a closing run followed by text does not close the fence (CommonMark)', () => {
    const content = ['```', '```not-a-closer', '## still quoted', '```', '## Real'].join('\n');
    expect(atxHeadings(content)).toEqual([{ line: 5, text: '## Real' }]);
  });

  it('closes a fence and reads the headings of CRLF Markdown', () => {
    const content = ['```', '## quoted', '```', '## Real'].join('\r\n');
    expect(atxHeadings(content)).toEqual([{ line: 4, text: '## Real' }]);
  });

  it('a backtick run whose info string carries a backtick opens no fence', () => {
    const content = ['``` `inline` ```', '## Real heading', '```', '## quoted', '```'].join('\n');
    expect(atxHeadings(content)).toEqual([{ line: 2, text: '## Real heading' }]);
  });

  it('a tilde opener may carry a backtick in its info string', () => {
    const content = ['~~~ `x`', '## quoted', '~~~', '## Real'].join('\n');
    expect(atxHeadings(content)).toEqual([{ line: 4, text: '## Real' }]);
  });
});
