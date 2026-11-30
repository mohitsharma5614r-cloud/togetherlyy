import React, { useState } from "react";
import { Button } from "@mantine/core";
import {
  IconArrowRight,
  IconBrandDiscordFilled,
  IconBrandYoutubeFilled,
  IconBrowser,
  IconFile,
  IconLink,
  IconList,
  IconMessageFilled,
  type IconProps,
  IconRefresh,
  IconScreenShare,
  IconVideo,
} from "@tabler/icons-react";
import { NewRoomButton } from "../TopBar/TopBar";
import styles from "./Home.module.css";

export const Home = () => {
  const [roomCode, setRoomCode] = useState("");

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = roomCode.trim();
    if (!trimmed) return;
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      window.location.assign(trimmed);
    } else if (trimmed.startsWith("/")) {
      window.location.assign(trimmed);
    } else {
      window.location.assign("/watch/" + trimmed);
    }
  };

  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div>
          <div className={styles.pillBadge}>
            <span className={styles.pillDot} />
            Synchronized Watch Parties
          </div>
          <h1 className={styles.heroTitle}>
            Watch together,{" "}
            <span className={styles.gradientText}>anywhere in sync.</span>
          </h1>
          <p className={styles.heroSub}>
            Stream YouTube, local files, your screen, or a shared cloud browser
            with friends in real time. No registration or downloads required.
          </p>
          <div className={styles.ctaRow}>
            <NewRoomButton size="lg" />
            <form onSubmit={handleJoinRoom} className={styles.joinForm}>
              <input
                className={styles.joinInput}
                placeholder="Enter room code..."
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
              />
              <Button
                type="submit"
                size="sm"
                variant="light"
                color="violet"
                rightSection={<IconArrowRight size={14} />}
              >
                Join
              </Button>
            </form>
          </div>
        </div>

        <div className={styles.previewFrame}>
          <img
            alt="WatchParty room preview"
            className={styles.previewImg}
            src="/screenshot4.png"
          />
        </div>
      </section>

      {/* Watch Sources */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionEyebrow}>Watch Anything</div>
          <h2 className={styles.sectionTitle}>Every source, one shared room</h2>
          <p className={styles.sectionSub}>
            Pick how you want to watch — from instant YouTube queues to cloud
            virtual browsers and direct file streaming.
          </p>
        </div>
        <div className={styles.bentoGrid}>
          <Feature
            Icon={IconBrowser}
            title="VBrowser"
            text="Watch together on a shared virtual browser running in the cloud."
          />
          <Feature
            Icon={IconBrandYoutubeFilled}
            title="YouTube"
            text="Queue and watch YouTube videos together in perfect sync."
          />
          <Feature
            Icon={IconScreenShare}
            title="Screensharing"
            text="Share a browser tab, app window, or your entire desktop."
          />
          <Feature
            Icon={IconFile}
            title="Local Files"
            text="Stream your own video file directly with optional in-browser transcoding."
          />
          <Feature
            Icon={IconLink}
            title="Direct URL"
            text="Paste any direct media link or HLS stream for everyone to watch."
          />
        </div>
      </section>

      {/* Social Spotlight */}
      <section className={styles.section}>
        <div className={styles.spotlightCard}>
          <div className={styles.previewFrame}>
            <img
              alt="Reactions and chat"
              className={styles.previewImg}
              src="/screenshot18.png"
            />
          </div>
          <div>
            <div className={styles.sectionEyebrow}>Live Reactions</div>
            <h2 className={styles.sectionTitle}>React to moments together</h2>
            <p className={styles.sectionSub} style={{ marginBottom: 24 }}>
              Find moments of shared joy even when you're apart. Playback,
              pauses, and seeks stay locked for every guest.
            </p>
            <div className={styles.bentoGrid}>
              <Feature
                Icon={IconRefresh}
                title="Synced Playback"
                text="Starts, stops, and seeks stay synchronized for everyone."
              />
              <Feature
                Icon={IconMessageFilled}
                title="Rich Chat"
                text="Reply, react with emojis, and drop memes in real time."
              />
              <Feature
                Icon={IconList}
                title="Playlists"
                text="Build and reorder a shared queue of videos to play next."
              />
              <Feature
                Icon={IconVideo}
                title="Video Chat"
                text="Hop on camera and mic when you want to watch face-to-face."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Theater Mode Spotlight */}
      <section className={styles.section}>
        <div className={`${styles.spotlightCard} ${styles.spotlightReverse}`}>
          <div>
            <div className={styles.sectionEyebrow}>Distraction-Free</div>
            <h2 className={styles.sectionTitle}>Cinema-grade Theater Mode</h2>
            <p className={styles.sectionSub}>
              Bring your video and chat front-and-center with a collapsible
              sidebar and clean dark-room framing.
            </p>
          </div>
          <div className={styles.previewFrame}>
            <img
              alt="Theater mode"
              className={styles.previewImg}
              src="/screenshot14.png"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionEyebrow}>Quick Start</div>
          <h2 className={styles.sectionTitle}>Ready in four steps</h2>
        </div>
        <div className={styles.stepsGrid}>
          <div className={styles.stepCard}>
            <div className={styles.stepNum}>01</div>
            <div className={styles.stepTitle}>Make a room</div>
            <div className={styles.stepDesc}>
              Click New Room to spin up a private WatchParty in one second.
            </div>
          </div>
          <div className={styles.stepCard}>
            <div className={styles.stepNum}>02</div>
            <div className={styles.stepTitle}>Share the link</div>
            <div className={styles.stepDesc}>
              Send the invite URL to your friends — no sign-up needed.
            </div>
          </div>
          <div className={styles.stepCard}>
            <div className={styles.stepNum}>03</div>
            <div className={styles.stepTitle}>Pick something</div>
            <div className={styles.stepDesc}>
              Paste a link, share your screen, or launch a cloud VBrowser.
            </div>
          </div>
          <div className={styles.stepCard}>
            <div className={styles.stepNum}>04</div>
            <div className={styles.stepTitle}>Press play</div>
            <div className={styles.stepDesc}>
              Enjoy synchronized playback, live chat, and emoji reactions.
            </div>
          </div>
        </div>
      </section>

      {/* Discord Bot */}
      <DiscordBot />
    </div>
  );
};

const Feature = ({
  Icon,
  text,
  title,
}: {
  Icon: React.ForwardRefExoticComponent<IconProps>;
  text: string;
  title: string;
}) => {
  return (
    <div className={styles.featureCard}>
      <div className={styles.featureIconWrap}>
        <Icon size={22} />
      </div>
      <h4 className={styles.featureTitle}>{title}</h4>
      <p className={styles.featureText}>{text}</p>
    </div>
  );
};

export const DiscordBot = () => {
  return (
    <section className={styles.section}>
      <div className={styles.spotlightCard}>
        <div className={styles.previewFrame}>
          <img
            alt="WatchParty Discord Bot"
            className={styles.previewImg}
            src="/screenshot5.png"
          />
        </div>
        <div>
          <div className={styles.sectionEyebrow}>Discord Integration</div>
          <h2 className={styles.sectionTitle}>
            Launch rooms straight from Discord
          </h2>
          <p className={styles.sectionSub} style={{ marginBottom: 18 }}>
            Add the WatchParty bot to your server and use{" "}
            <code>/watch</code> or <code>/watch video &lt;URL&gt;</code> to
            spin up a room instantly.
          </p>
          <Button
            leftSection={<IconBrandDiscordFilled size={18} />}
            component="a"
            size="lg"
            color="indigo"
            target="_blank"
            href="https://discord.com/api/oauth2/authorize?client_id=1071394728513380372&permissions=2147485696&scope=bot"
          >
            Add to Discord
          </Button>
        </div>
      </div>
    </section>
  );
};
