import React, { useContext, useState } from "react";
import { Alert, Checkbox, Modal, Button, Table } from "@mantine/core";
import { SubscribeButton } from "../SubscribeButton/SubscribeButton";
import { MetadataContext } from "../../MetadataContext";

export const ScreenShareModal = ({
  closeModal,
  startScreenShare,
}: {
  closeModal: () => void;
  startScreenShare: (
    useMediaSoup: boolean,
    shareAudio: boolean,
  ) => Promise<string | undefined>;
}) => {
  const { isSubscriber } = useContext(MetadataContext);
  const [shareAudio, setShareAudio] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string>();
  const subscribeButton = <SubscribeButton />;
  const start = async (relay: boolean) => {
    setError(undefined);
    setStarting(true);
    const error = await startScreenShare(relay, shareAudio);
    setStarting(false);
    if (error) setError(error);
    else closeModal();
  };
  return (
    <Modal
      opened={true}
      onClose={() => !starting && closeModal()}
      withCloseButton={!starting}
      title="Share your screen"
      centered
      size="auto"
    >
      <Checkbox
        mb="md"
        label="Share audio"
        checked={shareAudio}
        disabled={starting}
        onChange={(event) => {
          setShareAudio(event.currentTarget.checked);
          setError(undefined);
        }}
        description="In desktop Chrome or Edge, choose the browser tab playing sound and turn on “Share tab audio” in the picker."
      />
      {error && (
        <Alert color="red" role="alert" mb="md">
          {error}
        </Alert>
      )}
      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th />
            <Table.Th>Togetherlyy Free</Table.Th>
            <Table.Th>Togetherlyy Plus</Table.Th>
          </Table.Tr>
        </Table.Thead>

        <Table.Tbody>
          <Table.Tr>
            <Table.Td>Method</Table.Td>
            <Table.Td>
              Stream your video to each viewer from your device.
            </Table.Td>
            <Table.Td>
              Stream your video to our relay server, which sends it to each
              viewer, reducing bandwidth usage.
            </Table.Td>
          </Table.Tr>
          <Table.Tr>
            <Table.Td>Latency</Table.Td>
            <Table.Td>{`<1s`}</Table.Td>
            <Table.Td>{`<1s`}</Table.Td>
          </Table.Tr>
          <Table.Tr>
            <Table.Td>Recommended Max Viewers</Table.Td>
            <Table.Td>5</Table.Td>
            <Table.Td>20</Table.Td>
          </Table.Tr>
          <Table.Tr>
            <Table.Td>Recommended Upload Speed</Table.Td>
            <Table.Td>5 Mbps per viewer</Table.Td>
            <Table.Td>5 Mbps</Table.Td>
          </Table.Tr>
          <Table.Tr>
            <Table.Td></Table.Td>
            <Table.Td>
              <Button
                loading={starting}
                onClick={() => start(false)}
              >
                Start Screenshare
              </Button>
            </Table.Td>
            <Table.Td>
              {isSubscriber ? (
                <Button
                  color="orange"
                  loading={starting}
                  onClick={() => start(true)}
                >
                  Start Screenshare w/Relay
                </Button>
              ) : (
                subscribeButton
              )}
            </Table.Td>
          </Table.Tr>
        </Table.Tbody>
      </Table>
    </Modal>
  );
};
