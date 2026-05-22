import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { MetaverseSidebar } from '@/components/metaverse/MetaverseSidebar';
import { MapViewport } from '@/components/metaverse/MapViewport';
import { ChatSystem } from '@/components/metaverse/ChatSystem';
import { AssetControls } from '@/components/metaverse/AssetControls';

export default function MetaversePage() {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <MetaverseSidebar />
        <SidebarInset className="flex flex-col relative overflow-hidden">
          {/* Main Map Viewport */}
          <div className="flex-1 relative bg-muted/20">
            <MapViewport />
            
            {/* Top Stats/Overlay */}
            <div className="absolute top-6 left-6 right-6 flex justify-between items-start pointer-events-none">
              <div className="bg-card/90 backdrop-blur-sm border rounded-2xl p-4 shadow-lg pointer-events-auto">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">World Session</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="font-medium">1,204 Active Users</span>
                  </div>
                  <div className="h-4 w-px bg-border" />
                  <span className="font-medium">Neo Kyoto District</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pointer-events-auto">
                <AssetControls />
              </div>
            </div>

            {/* Bottom Floating UI: Chat and Friend Interaction */}
            <div className="absolute bottom-6 left-6 right-6 flex gap-6 items-end pointer-events-none">
              <div className="flex-1 pointer-events-auto">
                 <ChatSystem />
              </div>
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
