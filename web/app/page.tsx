import AgentHelp from "./_components/agent-help";
import Safety from "./_components/safety";
import SiteFooter from "./_components/site-footer";
import SiteHeader from "./_components/site-header";
import HardDrive from "./hard-drive";

export default function Home() {
  return (
    <>
      <main className="home" id="top">
        <SiteHeader />
        <HardDrive />
        <Safety />
        <AgentHelp />
      </main>
      <SiteFooter />
    </>
  );
}
