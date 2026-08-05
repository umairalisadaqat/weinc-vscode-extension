const vscode = require('vscode');

const BUILD_URL = 'https://my.we.inc/build';
const DASHBOARD_URL = 'https://my.we.inc';
const UTM_SOURCE = 'vscode';
const MAX_PROMPT_LENGTH = 4000;

/**
 * Returns the current editor selection as trimmed text, or an empty string
 * when there is no editor or no selection.
 */
function getSelectedText() {
  const editor = vscode.window.activeTextEditor;
  if (!editor || editor.selection.isEmpty) {
    return '';
  }
  return editor.document.getText(editor.selection).trim();
}

/**
 * Asks the user to describe the website when nothing is selected.
 */
async function promptForDescription() {
  const input = await vscode.window.showInputBox({
    title: 'WeInc: Build a website from this text',
    prompt: 'Describe the website you want to build',
    placeHolder: 'e.g. A landing page for a coffee shop in Austin with a menu and booking form',
    ignoreFocusOut: true,
  });
  return (input || '').trim();
}

/**
 * Builds the my.we.inc/build URL with the prompt encoded as a query param.
 */
function buildTargetUrl(promptText) {
  const clipped = promptText.slice(0, MAX_PROMPT_LENGTH);
  const query = `utm_source=${UTM_SOURCE}&prompt=${encodeURIComponent(clipped)}`;
  return `${BUILD_URL}?${query}`;
}

/**
 * Command: WeInc: Build a website from this text.
 * Uses the current selection, or prompts for a description, then opens
 * the WeInc builder in the default browser.
 */
async function buildFromText() {
  try {
    let text = getSelectedText();
    if (!text) {
      text = await promptForDescription();
    }
    if (!text) {
      return; // User cancelled or entered nothing.
    }

    const url = buildTargetUrl(text);
    const opened = await vscode.env.openExternal(vscode.Uri.parse(url, true));
    if (!opened) {
      vscode.window.showErrorMessage(
        'WeInc: could not open the browser. Visit https://my.we.inc/build and paste your description there.'
      );
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    vscode.window.showErrorMessage(`WeInc: something went wrong (${message}).`);
  }
}

/**
 * Command: WeInc: Open dashboard.
 */
async function openDashboard() {
  try {
    const opened = await vscode.env.openExternal(vscode.Uri.parse(DASHBOARD_URL, true));
    if (!opened) {
      vscode.window.showErrorMessage('WeInc: could not open the browser. Visit https://my.we.inc directly.');
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    vscode.window.showErrorMessage(`WeInc: something went wrong (${message}).`);
  }
}

/**
 * Extension entry point.
 */
function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('weinc.buildFromText', buildFromText),
    vscode.commands.registerCommand('weinc.openDashboard', openDashboard)
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
