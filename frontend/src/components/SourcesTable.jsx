import { useState } from 'react';
import { motion } from 'framer-motion';
import { HiExternalLink, HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import './SourcesTable.css';

export default function SourcesTable({ sources = [] }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState('');
  const [sortDir, setSortDir] = useState('asc');
  const perPage = 10;

  const sorted = [...sources].sort((a, b) => {
    if (!sortField) return 0;
    const aVal = a[sortField] || '';
    const bVal = b[sortField] || '';
    return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
  });

  const totalPages = Math.ceil(sorted.length / perPage);
  const paginated = sorted.slice((currentPage - 1) * perPage, currentPage * perPage);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  if (sources.length === 0) {
    return (
      <div className="sources-table__empty">
        <span className="sources-table__empty-icon">🔍</span>
        <p>No sources found for this analysis.</p>
      </div>
    );
  }

  return (
    <div className="sources-table">
      <div className="sources-table__wrapper">
        <table className="sources-table__table" role="table">
          <thead>
            <tr>
              <th>#</th>
              <th onClick={() => handleSort('source_name')} className="sources-table__sortable">
                Source {sortField === 'source_name' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
              <th>URL</th>
              <th>Snippet</th>
              <th onClick={() => handleSort('published_at')} className="sources-table__sortable">
                Date {sortField === 'published_at' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((source, i) => (
              <motion.tr
                key={source.id || i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="sources-table__row"
              >
                <td className="sources-table__num">{(currentPage - 1) * perPage + i + 1}</td>
                <td className="sources-table__name">
                  <div className="sources-table__name-inner">
                    <img
                      src={`https://www.google.com/s2/favicons?domain=${new URL(source.source_url || source.url || 'https://example.com').hostname}&sz=16`}
                      alt=""
                      className="sources-table__favicon"
                      loading="lazy"
                    />
                    <span>{source.source_name || source.name || 'Unknown'}</span>
                  </div>
                </td>
                <td>
                  <a
                    href={source.source_url || source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sources-table__link"
                    aria-label={`Open ${source.source_name || 'source'}`}
                  >
                    Visit <HiExternalLink size={12} />
                  </a>
                </td>
                <td className="sources-table__snippet">
                  <span className="line-clamp-2" title={source.content_snippet || source.snippet}>
                    {(source.content_snippet || source.snippet || '').substring(0, 100)}...
                  </span>
                </td>
                <td className="sources-table__date">
                  {source.published_at ? new Date(source.published_at).toLocaleDateString() : '—'}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="sources-table__pagination">
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            <HiChevronLeft size={16} />
          </button>
          <span className="sources-table__page-info">
            Page {currentPage} of {totalPages}
          </span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            <HiChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
