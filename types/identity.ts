export interface IdentityInfo {
	Trait: string;
	Keyword: string;
	Skill1: string;
	Skill2: string;
	Skill3: string;
	[key: string]: string;
}

export type IdentityMap = Record<string, Record<string, IdentityInfo>>;

export interface EgoGiftResponse {
	EGOGift: Record<string, unknown>;
	[key: string]: unknown;
}
