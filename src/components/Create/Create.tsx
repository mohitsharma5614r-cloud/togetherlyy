import React, { useContext, useEffect, useRef, useState } from "react";
import { createRoom } from "../TopBar/TopBar";
import { Button, Loader, Text } from "@mantine/core";
import { MetadataContext } from "../../MetadataContext";

export const Create = () => {
  const { user } = useContext(MetadataContext);
  const buttonEl = useRef<HTMLButtonElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => buttonEl.current?.click(), 1000);
    return () => window.clearTimeout(timer);
  }, []);

  const start = async () => {
    setFailed(false);
    try {
      const video = new URLSearchParams(window.location.search).get("video");
      const roomPath = await createRoom(user, video ?? undefined);
      window.location.assign(roomPath);
    } catch (error) {
      console.error("Unable to create a room", error);
      setFailed(true);
    }
  };
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        width: "100vw",
        height: "100vh",
      }}
    >
      {failed ? (
        <Text role="alert" c="red.4">
          Couldn’t create a room.
        </Text>
      ) : (
        <>
          <Loader />
          <Text>Creating room…</Text>
        </>
      )}
      <Button
        style={failed ? undefined : { display: "none" }}
        ref={buttonEl}
        onClick={start}
      >
        Try again
      </Button>
    </div>
  );
};
