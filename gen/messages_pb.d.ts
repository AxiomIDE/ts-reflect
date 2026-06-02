// package: axiom_official.ts_reflect
// file: messages.proto

import * as jspb from "google-protobuf";

export class ProbeMsg extends jspb.Message {
  getText(): string;
  setText(value: string): void;

  getValue(): number;
  setValue(value: number): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ProbeMsg.AsObject;
  static toObject(includeInstance: boolean, msg: ProbeMsg): ProbeMsg.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ProbeMsg, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ProbeMsg;
  static deserializeBinaryFromReader(message: ProbeMsg, reader: jspb.BinaryReader): ProbeMsg;
}

export namespace ProbeMsg {
  export type AsObject = {
    text: string,
    value: number,
  }
}

