import { Component } from 'react'
import { ErrorMessage } from './states'

// Remplace une page blanche par un message quand l'affichage d'une page échoue.
// « resetKey » (l'adresse) efface l'erreur quand on change de page.
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidUpdate(previous) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="ui-main ui-main--narrow">
        <ErrorMessage
          message="Une erreur est survenue lors de l’affichage de cette page."
          onRetry={() => window.location.reload()}
        />
      </main>
    )
  }
}
