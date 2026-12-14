import { Link } from 'react-router-dom';
import { exampleGroups } from '../data/examples';
import { PageLayout } from '../components/Layout';

export function HomePage() {
  return (
    <PageLayout>
      <article className="content-card home-intro">
        <div className="cta-row">
          <Link to="/plot" className="btn btn-primary">
            Use the Plotter
          </Link>
        </div>

        <hr />

        <h2 className="text-center">Example Protocols</h2>
        <p className="text-center small">Click a protocol to open it in the plotter with its graph.</p>

        <div className="examples-grid">
          {exampleGroups.map((group) => (
            <div className="example-column" key={group.heading}>
              <h3>{group.heading}</h3>
              <ul className="protocol-list">
                {group.items.map((item) => (
                  <li key={item.title}>
                    <Link to={`/plot?${item.query}`}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </article>
    </PageLayout>
  );
}
