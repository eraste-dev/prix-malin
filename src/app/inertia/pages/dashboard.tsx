import Page from '~/components/page'
import AppLayout from '~/layouts/app'

export default function Dashboard() {
  return (
    <Page title="Tableau de bord">
      <p>Le back-office de contenu arrivera ici.</p>
    </Page>
  )
}

Dashboard.layout = [AppLayout]
