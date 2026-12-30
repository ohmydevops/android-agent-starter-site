const promptText = document.querySelector('#prompt')
const label = document.querySelector('#copy b')
let timer
document.querySelector('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(promptText.textContent)
    label.textContent = 'Copied!'
  } catch {
    getSelection().selectAllChildren(promptText)
    label.textContent = 'Use Copy'
  }
  clearTimeout(timer)
  timer = setTimeout(() => label.textContent = 'Copy prompt', 2500)
}
