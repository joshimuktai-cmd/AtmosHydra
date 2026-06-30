/**
 * AdminHubPage — single landing for the Admin module.
 *
 * Two cards (shared ArchiveCard primitive so visual language matches
 * Catalog and Reports landings):
 *   • Configurations → /settings  (system + operator preferences)
 *   • Integrations   → /admin/integrations  (Atmos Bridge instances)
 */

import { Cog, Cable } from "lucide-react";
import { useNavigate } from "react-router";
import { ArchiveCard, ArchiveGrid, HeroIcon } from "../shared/ArchiveCard";

const FG = "'Figtree', sans-serif";

export function AdminHubPage() {
  const navigate = useNavigate();
  return (
    <div style={{
      flex: 1, overflow: "auto",
      backgroundColor: "var(--background)",
      fontFamily: FG, color: "var(--foreground)",
      padding: "24px 28px",
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>Admin</h1>
        <p style={{
          fontSize: 14, color: "var(--muted-foreground)",
          margin: "4px 0 24px",
        }}>
          System configuration and the integrations that feed Atmos Web.
        </p>

        <ArchiveGrid>
          <ArchiveCard
            title="Configurations"
            description="Catalogue policies, retention, AI agents, alert routing, audit export, and tenant-wide preferences."
            accent="#0ea5e9"
            accentSecondary="#0369a1"
            hero={<HeroIcon Icon={Cog} accent="#0ea5e9" />}
            onClick={() => navigate("/settings")}
          />
          <ArchiveCard
            title="Integrations"
            description="Atmos Bridge receiver-side instances — monitor intake health, pause/resume reception, register new bridges."
            accent="#f97316"
            accentSecondary="#9a3412"
            hero={<HeroIcon Icon={Cable} accent="#f97316" />}
            onClick={() => navigate("/admin/integrations")}
          />
        </ArchiveGrid>
      </div>
    </div>
  );
}
