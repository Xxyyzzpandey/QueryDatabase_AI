import React from 'react';
import { Sidebar } from "../../src/component/sidebar";
import { ConnectionForm } from "../../src/component/dbConnectionForm";

export default function ConnectionsPage() {
  return (
    <>
      <Sidebar />

      <main className="flex-1 bg-zinc-950 h-full overflow-y-auto flex items-center justify-center p-6">
        <ConnectionForm />
      </main>
    </>
  );
}