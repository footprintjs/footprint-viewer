import { readFileSync } from 'node:fs';
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, test } from 'vitest';
import { readOpeningCursor } from '../../src/test/openingCursor.js';
import { FootprintViewer, exportInferredConfig, storyFromRecording } from '../../dist/index.js';

// Generated locally by the Lens native replay probe after the candidate installation check.
const trace = JSON.parse(readFileSync('native-recording.json', 'utf8'));

for (const format of ['ESM', 'CJS']) {
  test(format + ' native tool recording survives the Viewer handoff', async () => {
    expect(trace.versions).toMatchObject({
      agentfootprint: '21.0.0-rc.0', footprintjs: '14.11.0', foottrace: '3.3.1', lens: '0.95.2',
    });
    const run = trace.formats[format];
    expect(run).toMatchObject({ toolCalls: 1, modelCalls: 2, result: 'native probe done' });
    expect(run.recording.events.length).toBeGreaterThan(0);
    expect(run.recording.snapshot.commitLog.length).toBeGreaterThan(0);
    expect(storyFromRecording(run.recording)?.steps.length).toBeGreaterThan(0);
    expect(exportInferredConfig(run.recording).lenses).toEqual(expect.arrayContaining(['story', 'flow', 'why']));
    render(<FootprintViewer source={{ kind: 'recording', data: run.recording }} config={{ landing: 'flow' }} />);
    const ready = await screen.findByTestId('viewer-ready');
    expect(screen.getByTestId('viewer-tab-flow')).toHaveAttribute('aria-selected', 'true');
    const { commit } = await readOpeningCursor(ready);
    expect(commit).toMatch(/^\d+$/);
    fireEvent.click(screen.getByTestId('viewer-tab-why'));
    await waitFor(() => expect(screen.getByTestId('viewer-tab-why')).toHaveAttribute('aria-selected', 'true'));
    await waitFor(() => expect(ready.getAttribute('data-cursor-commit')).toBe(commit));
  });
}

test('a bare log from the same recording cannot be offered as a complete recording', async () => {
  const log = trace.formats.ESM.recording.snapshot.commitLog;
  expect(() => exportInferredConfig(log)).toThrow(/needs a recording/);
  render(<FootprintViewer source={{ kind: 'recording', data: log }} />);
  await screen.findByTestId('viewer-refusal');
  expect(screen.queryByTestId('viewer-ready')).toBeNull();
});
