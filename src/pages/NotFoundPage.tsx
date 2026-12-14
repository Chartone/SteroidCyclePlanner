import { Link } from 'react-router-dom';
import { PageLayout } from '../components/Layout';

export function NotFoundPage() {
  return (
    <PageLayout>
      <article className="content-card text-center">
        <h1>Page not found</h1>
        <p className="page-subtitle">That route does not exist in this build.</p>
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </article>
    </PageLayout>
  );
}
