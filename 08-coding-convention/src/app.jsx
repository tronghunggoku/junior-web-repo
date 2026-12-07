import { useState } from 'react';

import ProductTable from '@/before/ProductTable.jsx';
import { Button } from '@/components/ui/button.jsx';
import { ProductCatalog } from '@/features/product-catalog/index.js';

const VERSIONS = { before: 'before', after: 'after' };

export function App() {
  const [activeVersion, setActiveVersion] = useState(VERSIONS.after);

  return (
    <main className="app">
      <header className="app__header">
        <h1>DEV-FE-014 · Coding Convention</h1>
        <p>
          Bài 1: <a href="./exercise-1-format-rename/before/index.html">file cũ (before)</a> ·{' '}
          <a href="./exercise-1-format-rename/after/index.html">sau khi format &amp; đặt tên lại</a>
        </p>
        <div className="app__switcher" role="group" aria-label="Chọn phiên bản bài 2">
          {Object.values(VERSIONS).map((version) => (
            <Button
              key={version}
              variant={version === activeVersion ? 'primary' : 'secondary'}
              aria-pressed={version === activeVersion}
              onClick={() => setActiveVersion(version)}
            >
              Bài 2 · {version === VERSIONS.before ? 'Trước refactor' : 'Sau refactor'}
            </Button>
          ))}
        </div>
      </header>

      {activeVersion === VERSIONS.before ? (
        <ProductTable title="Danh sách sản phẩm (before)" />
      ) : (
        <ProductCatalog title="Danh sách sản phẩm (after)" />
      )}
    </main>
  );
}
