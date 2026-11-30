import React, { useContext, useState } from "react";
import { serverPath, getUserImage, softWhite } from "../../utils/utils";
import { ActionIcon, Avatar, Button, Menu, Text } from "@mantine/core";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import { LoginModal } from "../Modal/LoginModal";
import { SubscribeButton } from "../SubscribeButton/SubscribeButton";
import { ProfileModal } from "../Modal/ProfileModal";
import Announce from "../Announce/Announce";
import { InviteButton } from "../InviteButton/InviteButton";
import appStyles from "../App/App.module.css";
import { MetadataContext } from "../../MetadataContext";
import config from "../../config";
import {
  IconBrandDiscord,
  IconBrandFacebookFilled,
  IconBrandGithub,
  IconBrandGoogleFilled,
  IconCirclePlusFilled,
  IconDatabase,
  IconLogin,
  IconMailFilled,
  IconTrash,
} from "@tabler/icons-react";
import styles from "./TopBar.module.css";

export async function createRoom(
  user: firebase.User | undefined,
  video = "",
) {
  const uid = user?.uid;
  const token = await user?.getIdToken();
  const response = await fetch(serverPath + "/createRoom", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      uid,
      token,
      video,
    }),
  });
  if (!response.ok) {
    throw new Error(`Room creation failed (HTTP ${response.status})`);
  }
  const { name } = await response.json();
  if (typeof name !== "string" || !/^\/[\w-]+$/.test(name)) {
    throw new Error("Invalid room name in the server response");
  }
  return "/watch" + name;
}

export const NewRoomButton = (props: {
  size?: string;
  openNewTab?: boolean;
}) => {
  const context = useContext(MetadataContext);
  const [creating, setCreating] = useState(false);
  const [failed, setFailed] = useState(false);

  const onClick = async () => {
    setCreating(true);
    setFailed(false);
    let roomTab: Window | null = null;
    try {
      // Open the tab while the click still grants permission to open popups.
      if (props.openNewTab) {
        roomTab = window.open("", "_blank");
        if (roomTab) roomTab.opener = null;
      }
      const roomPath = await createRoom(context.user);
      if (roomTab && !roomTab.closed) {
        roomTab.location.replace(roomPath);
      } else {
        window.location.assign(roomPath);
      }
    } catch (error) {
      roomTab?.close();
      console.error("Unable to create a room", error);
      setFailed(true);
    } finally {
      setCreating(false);
    }
  };
  return (
    <div>
      <Button
        size={props.size}
        className={styles.newRoomBtn}
        onClick={onClick}
        loading={creating}
        leftSection={<IconCirclePlusFilled size={18} />}
      >
        New Room
      </Button>
      {failed && (
        <Text role="alert" size="sm" c="red.4">
          Couldn’t create a room. Try again.
        </Text>
      )}
    </div>
  );
};

type SignInButtonProps = {};

export class SignInButton extends React.Component<SignInButtonProps> {
  static contextType = MetadataContext;
  declare context: React.ContextType<typeof MetadataContext>;
  public state = { isLoginOpen: false, isProfileOpen: false, userImage: null };

  async componentDidUpdate(prevProps: SignInButtonProps) {
    if (this.context.user && !this.state.userImage) {
      this.setState({ userImage: await getUserImage(this.context.user) });
    }
  }

  render() {
    if (this.context.user) {
      return (
        <div
          style={{
            margin: "4px",
            minWidth: "40px",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <Avatar
            src={this.state.userImage}
            onClick={() => this.setState({ isProfileOpen: true })}
          />
          {this.state.isProfileOpen && this.context.user && (
            <ProfileModal
              userImage={this.state.userImage}
              close={() => this.setState({ isProfileOpen: false })}
            />
          )}
        </div>
      );
    }
    return (
      <React.Fragment>
        {this.state.isLoginOpen && (
          <LoginModal
            closeModal={() => this.setState({ isLoginOpen: false })}
          />
        )}
        <Button
          leftSection={<IconLogin />}
          onClick={() => this.setState({ isLoginOpen: true })}
        >
          Sign in
        </Button>
      </React.Fragment>
    );
  }
}

export class ListRoomsButton extends React.Component<{}> {
  static contextType = MetadataContext;
  declare context: React.ContextType<typeof MetadataContext>;
  public state = { rooms: [] as PersistentRoom[] };

  componentDidMount() {
    this.refreshRooms();
  }

  refreshRooms = async () => {
    if (this.context.user) {
      const token = await this.context.user.getIdToken();
      const response = await fetch(
        serverPath + `/listRooms?uid=${this.context.user?.uid}&token=${token}`,
      );
      this.setState({ rooms: await response.json() });
    }
  };

  deleteRoom = async (roomId: string) => {
    if (this.context.user) {
      const token = await this.context.user.getIdToken();
      await fetch(
        serverPath +
          `/deleteRoom?uid=${this.context.user?.uid}&token=${token}&roomId=${roomId}`,
        { method: "DELETE" },
      );
      this.setState({
        rooms: this.state.rooms.filter((room) => room.roomId !== roomId),
      });
      this.refreshRooms();
    }
  };

  render() {
    return (
      <Menu>
        <Menu.Target>
          <Button
            color="grey"
            onClick={this.refreshRooms}
            leftSection={<IconDatabase />}
          >
            My rooms
          </Button>
        </Menu.Target>
        <Menu.Dropdown>
          {this.state.rooms.length === 0 && (
            <Menu.Item disabled>You have no permanent rooms.</Menu.Item>
          )}
          {this.state.rooms.map((room: any) => {
            return (
              <Menu.Item
                key={room.roomId}
                component="a"
                href={
                  room.vanity ? "/r/" + room.vanity : "/watch" + room.roomId
                }
              >
                <div style={{ display: "flex", alignItems: "center" }}>
                  <div>
                    <Text>
                      {room.vanity
                        ? `/r/${room.vanity}`
                        : `/watch${room.roomId}`}
                    </Text>
                    <Text size="xs" c="grey">
                      {room.roomId}
                    </Text>
                  </div>
                  <div style={{ marginLeft: "auto", paddingLeft: "20px" }}>
                    <ActionIcon
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        e.nativeEvent.stopImmediatePropagation();
                        e.preventDefault();
                        this.deleteRoom(room.roomId);
                      }}
                      color="red"
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </div>
                </div>
              </Menu.Item>
            );
          })}
        </Menu.Dropdown>
      </Menu>
    );
  }
}

export const TopBar = (props: {
  hideNewRoom?: boolean;
  hideSignin?: boolean;
  hideMyRooms?: boolean;
  roomTitle?: string;
  roomDescription?: string;
  roomTitleColor?: string;
}) => {
  const context = useContext(MetadataContext);
  const subscribeButton = <SubscribeButton />;
  return (
    <header className={styles.topbar}>
      <a href="/" className={styles.brandLink}>
        <div className={styles.brandIcon}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M8 5.5v13l11-6.5-11-6.5z"
              fill="#ffffff"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        {!(props.roomTitle || props.roomDescription) && (
          <div className={styles.brandText}>
            <span>Watch</span>
            <span className={styles.brandAccent}>Party</span>
          </div>
        )}
      </a>
      {(props.roomTitle || props.roomDescription) && (
        <div className={styles.roomBadge}>
          <div
            className={styles.roomTitle}
            style={{
              color: props.roomTitleColor || softWhite,
            }}
          >
            {props.roomTitle?.toUpperCase()}
          </div>
          {props.roomDescription && (
            <Text size="xs" c="dimmed">
              {props.roomDescription}
            </Text>
          )}
        </div>
      )}
      <Announce />
      <div className={`${appStyles.mobileStack} ${styles.actions}`}>
        <div className={styles.socialGroup}>
          <ActionIcon
            component="a"
            variant="subtle"
            color="gray"
            size="lg"
            radius="md"
            href="https://discord.gg/3rYj5HV"
            target="_blank"
            rel="noopener noreferrer"
            title="Discord"
          >
            <IconBrandDiscord size={18} />
          </ActionIcon>
          <ActionIcon
            component="a"
            variant="subtle"
            color="gray"
            size="lg"
            radius="md"
            href="https://github.com/howardchung/watchparty"
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub"
          >
            <IconBrandGithub size={18} />
          </ActionIcon>
        </div>
        {!props.hideNewRoom && <NewRoomButton openNewTab />}
        {!props.hideMyRooms && context.user && <ListRoomsButton />}
        {subscribeButton}
        {!props.hideSignin && <SignInButton />}
      </div>
    </header>
  );
};
