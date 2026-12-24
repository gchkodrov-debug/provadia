'use client';

/**
 * NEXUS — Scene Boundary
 *
 * The renderer is the one part of the application that can fail in ways no
 * amount of typing prevents: a shader that a particular driver refuses, a
 * texture the GPU cannot allocate, a buffer that comes back empty. Without a
 * boundary any of those unmounts the whole tree and leaves a blank page with
 * nothing to say for itself.
 *
 * This catches a fault in the scene, reports it in the system log where the
 * rest of the machine's diagnostics live, and offers a remount — the scene is
 * rebuilt from scratch without reloading the page, so the conversation, the
 * settings and the boot are all kept.
 */

import { Component, Fragment, type ReactNode } from 'react';

import { useSystemStore } from '@/stores/useSystemStore';

interface Props {
  children: ReactNode;
}

interface State {
  failed: boolean;
  message: string;
  /** Incremented per retry; keys the children so they remount cleanly. */
  attempt: number;
}

export class SceneBoundary extends Component<Props, State> {
  state: State = { failed: false, message: '', attempt: 0 };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { failed: true, message: error.message || 'Unknown fault' };
  }

  componentDidCatch(error: Error) {
    useSystemStore.getState().pushLog('RENDER', `Scene fault · ${(error.message || 'unknown').slice(0, 48)}`, 'warn');
  }

  private retry = () => {
    useSystemStore.getState().pushLog('RENDER', 'Scene remounting', 'info');
    this.setState((s) => ({ failed: false, message: '', attempt: s.attempt + 1 }));
  };

  render() {
    if (this.state.failed) {
      return (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-void-abyss">
          <div className="flex w-[420px] max-w-[88vw] flex-col items-center gap-4 text-center">
            <span className="value-mono text-nano tracking-[0.42em] text-alert">RENDER HALTED</span>
            <p className="text-tiny leading-relaxed text-chrome-2">
              The scene stopped: <span className="text-chrome-1">{this.state.message.slice(0, 120)}</span>
            </p>
            <button
              type="button"
              onClick={this.retry}
              className="focus-ring value-mono rounded-[3px] border border-holo/35 bg-holo/[0.06] px-5 py-2.5 text-tiny tracking-[0.3em] text-chrome-white transition-colors hover:border-holo/70 hover:bg-holo/[0.12]"
            >
              REBUILD SCENE
            </button>
            <span className="value-mono text-nano tracking-[0.2em] text-chrome-4">
              THE CONVERSATION AND SETTINGS ARE KEPT
            </span>
          </div>
        </div>
      );
    }

    return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>;
  }
}
