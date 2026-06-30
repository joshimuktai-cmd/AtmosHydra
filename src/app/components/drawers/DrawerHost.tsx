import React from "react";
import { useDrawer } from "./DrawerContext";
import { MissionDetailDrawer } from "./MissionDetailDrawer";
import { ThreatDetailDrawer } from "./ThreatDetailDrawer";
import { IntelDetailDrawer } from "./IntelDetailDrawer";
import { AssetDetailDrawer } from "./AssetDetailDrawer";
import { CatalogueAssetDrawer } from "./CatalogueAssetDrawer";
import { ReportDetailDrawer } from "./ReportDetailDrawer";
import { AARDetailDrawer } from "./AARDetailDrawer";
import { CommsDetailDrawer } from "./CommsDetailDrawer";
import { TaskDetailDrawer } from "./TaskDetailDrawer";
import { ZoneDetailDrawer } from "./ZoneDetailDrawer";
import { RuleSetEditorDrawer } from "./RuleSetEditorDrawer";
import { AtmosReportDrawer } from "./AtmosReportDrawer";
import { CreateMissionDrawer } from "./CreateMissionDrawer";
import { ObservationDetailDrawer } from "./ObservationDetailDrawer";
import { TraceDetailDrawer } from "./TraceDetailDrawer";
import { EnemyDetailDrawer } from "./EnemyDetailDrawer";
import { TargetDetailDrawer } from "./TargetDetailDrawer";
import { CreateAssetDrawer } from "./CreateAssetDrawer";
import { CreateTargetDrawer } from "./CreateTargetDrawer";

export function DrawerHost() {
  const { drawer, closeDrawer } = useDrawer();

  if (!drawer.isOpen || !drawer.contentType) return null;

  return (
    <div className="flex h-full shrink-0" style={{ position: "relative" }}>
      {/* Backdrop overlay — subtle click-away */}
      <div
        className="fixed inset-0"
        style={{
          backgroundColor: "var(--backdrop-heavy)",
          zIndex: 40,
          transition: "opacity 200ms ease",
          opacity: drawer.isOpen ? 1 : 0,
        }}
        // Close only on a press that starts on the backdrop itself. Using
        // onMouseDown (not onClick) prevents the stray post-selection click
        // from a portaled EdgeSelect dropdown from dismissing the drawer.
        onMouseDown={() => closeDrawer()}
      />

      {/* Panel container */}
      <div
        className="fixed top-0 right-0 h-full"
        style={{
          zIndex: 50,
          transition: "transform 200ms ease",
          transform: drawer.isOpen ? "translateX(0)" : "translateX(100%)",
        }}
      >
        {drawer.contentType === "mission-detail" && <MissionDetailDrawer />}
        {drawer.contentType === "threat-detail" && <ThreatDetailDrawer />}
        {drawer.contentType === "intel-detail" && <IntelDetailDrawer />}
        {drawer.contentType === "asset-detail" && <AssetDetailDrawer />}
        {drawer.contentType === "catalogue-asset" && <CatalogueAssetDrawer />}
        {drawer.contentType === "report-detail" && <ReportDetailDrawer />}
        {drawer.contentType === "aar-detail" && <AARDetailDrawer />}
        {drawer.contentType === "comms-detail" && <CommsDetailDrawer />}
        {drawer.contentType === "task-detail" && <TaskDetailDrawer />}
        {drawer.contentType === "zone-detail" && <ZoneDetailDrawer />}
        {drawer.contentType === "ruleset-editor" && <RuleSetEditorDrawer />}
        {drawer.contentType === "atmos-report-detail" && <AtmosReportDrawer />}
        {drawer.contentType === "create-mission" && <CreateMissionDrawer />}
        {drawer.contentType === "observation-detail" && <ObservationDetailDrawer />}
        {drawer.contentType === "trace-detail" && <TraceDetailDrawer />}
        {drawer.contentType === "enemy-detail" && <EnemyDetailDrawer />}
        {drawer.contentType === "target-detail" && <TargetDetailDrawer />}
        {drawer.contentType === "create-asset" && <CreateAssetDrawer />}
        {drawer.contentType === "create-target" && <CreateTargetDrawer />}
      </div>
    </div>
  );
}