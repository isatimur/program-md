#!/usr/bin/env node
// Entry point for `npx program-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/program-md/scripts/program-md.mjs';

main();
